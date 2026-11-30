import React from "react";
import { useParams } from "react-router-dom";
import ProjectPage from "./ProjectPage";
import data from "./portfolioData/portfolioData.json"


// Individual page for a portfolio entry that has an "id": /portfolio/<id>
export function portfolioProjectPath(info){
    return info.id ? `/portfolio/${info.id}` : null
}

function PortfolioProject(){
    const { projectId } = useParams()
    const project = data.largeProjects.find((p) => p.id === projectId)
    return <ProjectPage project={project}/>
}

export default PortfolioProject;
