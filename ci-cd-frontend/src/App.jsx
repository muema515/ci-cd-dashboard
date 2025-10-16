import React, { useState, useEffect } from "react"
import axios from "axios"

const styles = {
  app: {
    minHeight: "100vh",
    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif"
  },
  header: {
    background: "#2c3e50",
    color: "white",
    padding: "1rem 2rem",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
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
    fontSize: "1rem"
  },
  button: {
    padding: "0.75rem 1.5rem",
    background: "#3498db",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "1rem"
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
    background: "white"
  },
  projectHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1rem"
  },
  statusBadge: {
    color: "white",
    padding: "0.25rem 0.75rem",
    borderRadius: "12px",
    fontSize: "0.8rem",
    fontWeight: "bold"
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

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <h1>CI/CD Dashboard</h1>
      </header>

      <div style={styles.container}>
        {/* Project Creation Form */}
        <div style={styles.section}>
          <h2>Create New Project</h2>
          <form onSubmit={createProject} style={styles.projectForm}>
            <input
              type="text"
              placeholder="Project Name"
              value={newProject.name}
              onChange={(e) => setNewProject({...newProject, name: e.target.value})}
              required
              style={styles.input}
            />
            <input
              type="url"
              placeholder="Repository URL"
              value={newProject.repoUrl}
              onChange={(e) => setNewProject({...newProject, repoUrl: e.target.value})}
              required
              style={styles.input}
            />
            <input
              type="text"
              placeholder="Branch (default: main)"
              value={newProject.branch}
              onChange={(e) => setNewProject({...newProject, branch: e.target.value})}
              style={styles.input}
            />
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
                    <h3>{project.name}</h3>
                    <span 
                      style={{
                        ...styles.statusBadge,
                        backgroundColor: getStatusColor(project.lastBuildStatus)
                      }}
                    >
                      {project.lastBuildStatus || "pending"}
                    </span>
                  </div>
                  <p><strong>Repo:</strong> {project.repoUrl}</p>
                  <p><strong>Branch:</strong> {project.branch}</p>
                  <p><strong>Last Build:</strong> {project.lastBuildTime || "Never"}</p>
                  
                  <div>
                    <button 
                      onClick={() => triggerDeployment(project.id)}
                      disabled={project.deploymentStatus === "running"}
                      style={{
                        ...styles.button,
                        background: project.deploymentStatus === "running" ? "#95a5a6" : "#27ae60",
                        width: "100%",
                        marginTop: "1rem"
                      }}
                    >
                      {project.deploymentStatus === "running" ? "Deploying..." : "Deploy"}
                    </button>
                  </div>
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
