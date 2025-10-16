import React, { useState, useEffect } from "react"
import axios from "axios"

const styles = {
  app: {
    minHeight: "100vh",
    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
    backgroundColor: "#f5f5f5"
  },
  header: {
    background: "#2c3e50",
    color: "white",
    padding: "1rem 2rem",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    marginBottom: "0"
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "2rem"
  },
  section: {
    background: "white",
    borderRadius: "8px",
    padding: "2rem",
    marginBottom: "2rem",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  projectForm: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr auto",
    gap: "1rem",
    alignItems: "end"
  },
  input: {
    padding: "0.75rem",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "1rem",
    width: "100%"
  },
  button: {
    padding: "0.75rem 1.5rem",
    background: "#3498db",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "1rem",
    fontWeight: "bold"
  },
  projectsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
    gap: "1.5rem"
  },
  projectCard: {
    border: "1px solid #e1e8ed",
    borderRadius: "8px",
    padding: "1.5rem",
    background: "white",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  projectHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1rem",
    paddingBottom: "0.5rem",
    borderBottom: "1px solid #ecf0f1"
  },
  projectTitle: {
    margin: "0",
    color: "#2c3e50",
    fontSize: "1.25rem"
  },
  statusBadge: {
    color: "white",
    padding: "0.25rem 0.75rem",
    borderRadius: "12px",
    fontSize: "0.8rem",
    fontWeight: "bold",
    textTransform: "capitalize"
  },
  projectInfo: {
    marginBottom: "0.5rem",
    lineHeight: "1.4"
  },
  projectInfoLabel: {
    fontWeight: "bold",
    color: "#2c3e50"
  },
  projectInfoValue: {
    color: "#555",
    wordBreak: "break-all"
  },
  deployButton: {
    width: "100%",
    padding: "0.75rem",
    background: "#27ae60",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "1rem",
    fontWeight: "bold",
    marginTop: "1rem",
    transition: "background-color 0.2s"
  },
  deployButtonDisabled: {
    background: "#95a5a6",
    cursor: "not-allowed"
  },
  buildInfo: {
    marginTop: "1rem",
    paddingTop: "1rem",
    borderTop: "1px solid #ecf0f1"
  },
  buildTime: {
    fontSize: "0.9rem",
    color: "#7f8c8d",
    fontStyle: "italic"
  }
}

function App() {
  const [projects, setProjects] = useState([])
  const [newProject, setNewProject] = useState({ name: "", repoUrl: "", branch: "main" })

  useEffect(() => {
    console.log("App component mounted")
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const response = await axios.get("/api/projects")
      setProjects(response.data)
    } catch (error) {
      console.error("Error fetching projects:", error)
    }
  }

  const createProject = async (e) => {
    e.preventDefault()
    try {
      await axios.post("/api/projects", newProject)
      setNewProject({ name: "", repoUrl: "", branch: "main" })
      fetchProjects()
    } catch (error) {
      console.error("Error creating project:", error)
    }
  }

  const triggerDeployment = async (projectId) => {
    try {
      await axios.post(`/api/projects/${projectId}/deploy`)
      fetchProjects()
    } catch (error) {
      console.error("Error triggering deployment:", error)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      "success": "#27ae60",
      "failed": "#e74c3c",
      "running": "#3498db",
      "pending": "#f39c12"
    }
    return colors[status] || "#95a5a6"
  }

  const formatDate = (dateString) => {
    if (!dateString) return "Never"
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <h1>🚀 CI/CD Dashboard</h1>
      </header>

      <div style={styles.container}>
        {/* Project Creation Form */}
        <div style={styles.section}>
          <h2>Create New Project</h2>
          <form onSubmit={createProject} style={styles.projectForm}>
            <div>
              <label style={{display: "block", marginBottom: "0.5rem", fontWeight: "bold"}}>
                Project Name
              </label>
              <input
                type="text"
                placeholder="Enter project name"
                value={newProject.name}
                onChange={(e) => setNewProject({...newProject, name: e.target.value})}
                required
                style={styles.input}
              />
            </div>
            <div>
              <label style={{display: "block", marginBottom: "0.5rem", fontWeight: "bold"}}>
                Repository URL
              </label>
              <input
                type="url"
                placeholder="https://github.com/username/repo"
                value={newProject.repoUrl}
                onChange={(e) => setNewProject({...newProject, repoUrl: e.target.value})}
                required
                style={styles.input}
              />
            </div>
            <div>
              <label style={{display: "block", marginBottom: "0.5rem", fontWeight: "bold"}}>
                Branch
              </label>
              <input
                type="text"
                placeholder="main"
                value={newProject.branch}
                onChange={(e) => setNewProject({...newProject, branch: e.target.value})}
                style={styles.input}
              />
            </div>
            <button type="submit" style={styles.button}>
              Create Project
            </button>
          </form>
        </div>

        {/* Projects List */}
        <div style={styles.section}>
          <h2>Projects ({projects.length})</h2>
          {projects.length === 0 ? (
            <p>No projects yet. Create your first project above.</p>
          ) : (
            <div style={styles.projectsGrid}>
              {projects.map(project => (
                <div key={project.id} style={styles.projectCard}>
                  <div style={styles.projectHeader}>
                    <h3 style={styles.projectTitle}>{project.name}</h3>
                    <span 
                      style={{
                        ...styles.statusBadge,
                        backgroundColor: getStatusColor(project.lastBuildStatus)
                      }}
                    >
                      {project.lastBuildStatus || "pending"}
                    </span>
                  </div>
                  
                  <div style={styles.projectInfo}>
                    <span style={styles.projectInfoLabel}>Repo: </span>
                    <span style={styles.projectInfoValue}>{project.repoUrl}</span>
                  </div>
                  
                  <div style={styles.projectInfo}>
                    <span style={styles.projectInfoLabel}>Branch: </span>
                    <span style={styles.projectInfoValue}>{project.branch}</span>
                  </div>
                  
                  <div style={styles.buildInfo}>
                    <div style={styles.projectInfo}>
                      <span style={styles.projectInfoLabel}>Last Build: </span>
                      <span style={styles.buildTime}>{formatDate(project.lastBuildTime)}</span>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => triggerDeployment(project.id)}
                    disabled={project.deploymentStatus === "running"}
                    style={{
                      ...styles.deployButton,
                      ...(project.deploymentStatus === "running" && styles.deployButtonDisabled)
                    }}
                  >
                    {project.deploymentStatus === "running" ? "🔄 Deploying..." : "🚀 Deploy"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App