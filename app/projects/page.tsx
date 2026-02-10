import { getProjects } from "./actions"
import { ProjectDashboard } from "@/components/project-dashboard"
import { DashboardHeader } from "@/components/dashboard-header"

export default async function ProjectsPage() {
    const projects = await getProjects()

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <DashboardHeader />
            <ProjectDashboard initialProjects={projects} />
        </div>
    )
}
