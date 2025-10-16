import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import cron from "node-cron";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

// In-memory storage (replace with database in production)
let projects = [];
let projectIdCounter = 1;

// Mock build and deployment functions
const runBuild = async (project) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Simulate build process - 80% success rate
      const success = Math.random() > 0.2;
      resolve({
        status: success ? "success" : "failed",
        timestamp: new Date().toISOString(),
        log: success ? "Build completed successfully" : "Build failed: tests not passing"
      });
    }, 3000);
  });
};

const runDeployment = async (project) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Simulate deployment process - 90% success rate
      const success = Math.random() > 0.1;
      resolve({
        status: success ? "success" : "failed",
        timestamp: new Date().toISOString(),
        log: success ? "Deployment completed successfully" : "Deployment failed: server error"
      });
    }, 5000);
  });
};

// Routes
app.get("/api/projects", (req, res) => {
  res.json(projects);
});

app.post("/api/projects", (req, res) => {
  const { name, repoUrl, branch } = req.body;
  
  const newProject = {
    id: projectIdCounter++,
    name,
    repoUrl,
    branch: branch || "main",
    lastBuildStatus: "pending",
    lastBuildTime: null,
    deploymentStatus: "idle",
    buildHistory: []
  };
  
  projects.push(newProject);
  res.status(201).json(newProject);
});

app.post("/api/projects/:id/deploy", async (req, res) => {
  const projectId = parseInt(req.params.id);
  const project = projects.find(p => p.id === projectId);
  
  if (!project) {
    return res.status(404).json({ error: "Project not found" });
  }
  
  project.deploymentStatus = "running";
  
  try {
    // Run build first
    const buildResult = await runBuild(project);
    project.buildHistory.unshift(buildResult);
    project.lastBuildStatus = buildResult.status;
    project.lastBuildTime = buildResult.timestamp;
    
    if (buildResult.status === "success") {
      // If build succeeds, run deployment
      const deployResult = await runDeployment(project);
      project.deploymentStatus = deployResult.status;
    } else {
      project.deploymentStatus = "failed";
    }
    
    res.json(project);
  } catch (error) {
    project.deploymentStatus = "failed";
    res.status(500).json({ error: "Deployment failed" });
  }
});

// Simulate webhook endpoint for GitHub/GitLab
app.post("/api/webhook/:projectId", async (req, res) => {
  const projectId = parseInt(req.params.projectId);
  const project = projects.find(p => p.id === projectId);
  
  if (project) {
    // Auto-trigger build and deployment on webhook
    project.deploymentStatus = "running";
    
    const buildResult = await runBuild(project);
    project.buildHistory.unshift(buildResult);
    project.lastBuildStatus = buildResult.status;
    project.lastBuildTime = buildResult.timestamp;
    
    if (buildResult.status === "success") {
      const deployResult = await runDeployment(project);
      project.deploymentStatus = deployResult.status;
    } else {
      project.deploymentStatus = "failed";
    }
  }
  
  res.json({ received: true });
});

// Clean up old build history (keep last 10)
cron.schedule("0 0 * * *", () => {
  projects.forEach(project => {
    if (project.buildHistory.length > 10) {
      project.buildHistory = project.buildHistory.slice(0, 10);
    }
  });
});

app.listen(PORT, () => {
  console.log(`CI/CD Dashboard backend running on http://localhost:${PORT}`);
});
