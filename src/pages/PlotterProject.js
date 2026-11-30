import React from "react";
import { useParams } from "react-router-dom";
import ProjectPage from "./ProjectPage";
import data from "./portfolioData/plotterData.json"


// Individual page for a large plotter project: /plotter/<id>
function PlotterProject(){
    const { projectId } = useParams()
    const project = data.largeProjects.find((p) => p.id === projectId)
    return <ProjectPage project={project}/>
}

export default PlotterProject;
