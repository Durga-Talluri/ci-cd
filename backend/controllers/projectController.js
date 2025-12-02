const Project = require('../models/Project');
const AuditResult = require('../models/AuditResult');
const auditRunner = require('../services/auditRunner');
const alertsEngine = require('../services/alertsEngine');

/**
 * Create a new project
 * POST /api/projects
 * Requires authentication
 */
async function createProject(req, res) {
  try {
    const { name, url } = req.body;

    if (!name || !url) {
      return res.status(400).json({ error: 'Name and URL are required' });
    }

    // User is attached by auth middleware
    const project = new Project({ name, url, userId: req.userId });
    await project.save();

    res.status(201).json(project);
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ error: 'Failed to create project', message: error.message });
  }
}

/**
 * Get all projects
 * GET /api/projects
 * Returns only user's projects (requires authentication)
 */
async function getAllProjects(req, res) {
  try {
    // Only return projects belonging to the authenticated user
    const projects = await Project.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'Failed to fetch projects', message: error.message });
  }
}

/**
 * Get a single project
 * GET /api/projects/:id
 * Requires authentication and ownership verification
 */
async function getProject(req, res) {
  try {
    const project = await Project.findOne({ 
      _id: req.params.id,
      userId: req.userId 
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ error: 'Failed to fetch project', message: error.message });
  }
}

/**
 * Get all audits for a project
 * GET /api/projects/:id/audits
 * Requires authentication and ownership verification
 */
async function getProjectAudits(req, res) {
  try {
    // Verify project ownership
    const project = await Project.findOne({ 
      _id: req.params.id,
      userId: req.userId 
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const audits = await AuditResult.find({ projectId: req.params.id })
      .sort({ timestamp: -1 });
    
    res.json(audits);
  } catch (error) {
    console.error('Get project audits error:', error);
    res.status(500).json({ error: 'Failed to fetch audits', message: error.message });
  }
}

/**
 * Run audit for a registered project
 * POST /api/projects/:id/audits
 * Requires authentication and ownership verification
 */
async function runProjectAudit(req, res) {
  try {
    // Verify project ownership
    const project = await Project.findOne({ 
      _id: req.params.id,
      userId: req.userId 
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Run the audit
    const auditResult = await auditRunner.runAudit(project.url, project._id);
    
    // Add userId to audit result
    auditResult.userId = req.userId;

    // Check thresholds
    const alerts = alertsEngine.checkThresholds(auditResult.metrics);
    auditResult.alerts = alerts;

    // Save to database
    const savedAudit = new AuditResult(auditResult);
    await savedAudit.save();

    res.json(savedAudit);
  } catch (error) {
    console.error('Run project audit error:', error);
    res.status(500).json({ error: 'Failed to run audit', message: error.message });
  }
}

/**
 * Compare multiple projects
 * GET /api/projects/comparison/compare?ids=id1,id2,id3
 * Requires authentication - only compares user's projects
 */
async function compareProjects(req, res) {
  try {
    const { ids } = req.query;
    
    if (!ids) {
      return res.status(400).json({ error: 'Project IDs are required' });
    }

    const projectIds = ids.split(',');
    
    // Verify all projects belong to the user
    const projects = await Project.find({ 
      _id: { $in: projectIds },
      userId: req.userId 
    });
    
    if (projects.length !== projectIds.length) {
      return res.status(403).json({ error: 'Some projects not found or access denied' });
    }
    
    // Get latest audit for each project
    const comparisons = await Promise.all(
      projectIds.map(async (projectId) => {
        const latestAudit = await AuditResult.findOne({ projectId })
          .sort({ timestamp: -1 });
        
        const project = projects.find(p => p._id.toString() === projectId);
        
        return {
          projectId,
          projectName: project?.name || 'Unknown',
          latestAudit: latestAudit || null
        };
      })
    );

    res.json(comparisons);
  } catch (error) {
    console.error('Compare projects error:', error);
    res.status(500).json({ error: 'Failed to compare projects', message: error.message });
  }
}

module.exports = {
  createProject,
  getAllProjects,
  getProject,
  getProjectAudits,
  runProjectAudit,
  compareProjects
};

