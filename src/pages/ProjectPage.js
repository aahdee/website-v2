import React, { useState } from "react";
import { Link } from "react-router-dom";
import BackButton from "../utils/BackButton";
import FormattedText from "../utils/FormattedText";
import ImageViewer, { ZoomableImage } from "../utils/ImageViewer";
import { fullImage, thumbImage } from "./imageSources"
import "./ProjectPage.css"


// Pull the video ID out of any common YouTube link format, or accept a bare ID:
//   https://www.youtube.com/watch?v=ID, https://youtu.be/ID,
//   https://www.youtube.com/shorts/ID, https://www.youtube.com/embed/ID
function youTubeId(url){
    const match = String(url).match(
        /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/
    )
    if (match) return match[1]
    return /^[\w-]{11}$/.test(url) ? url : null
}

// Clickable YouTube thumbnail with a play button. Clicking opens the video
// in the viewer overlay and starts playing it.
function VideoPoster(props){
    const id = youTubeId(props.url)
    if (!id) return null
    return(
        <button
            type="button"
            className="ProjectVideo"
            onClick={() => props.onOpen({ youTubeId: id, alt: props.title })}
            aria-label={`Play ${props.title}`}
        >
            <img
                className="ProjectVideoThumb"
                src={props.thumbnail
                    // Your own image (uses its small .thumb.webp if generated)
                    ? thumbImage(props.thumbnail)
                    // Otherwise YouTube's own thumbnail for the video
                    : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
                alt=""
                loading="lazy"
            />
            <span className="ProjectVideoPlay" aria-hidden="true"/>
        </button>
    )
}


// Shared layout for an individual project page (used by PlotterProject and
// PortfolioProject). `project` is an entry from a portfolio JSON file:
//   name, year?, longDescription? (or "long-description"), link?,
//   video? (YouTube link, or a list of them),
//   videoThumbnail? (image path, or a list matching the videos), photos?
// where each photo is { imageLink, description? }.
function ProjectPage(props){
    const project = props.project
    const [viewing, setViewing] = useState(null)
    const closeViewer = () => setViewing(null)

    if (!project){
        return(
            <div className="subpage ProjectPage">
                <p className="Title">Project not found</p>
                <BackButton text="Back"/>
            </div>
        )
    }

    const longDescription = project.longDescription || project["long-description"]
    // "video" can be a single YouTube link or a list of them
    const videos = [].concat(project.video || [])
    // Optional custom thumbnail image(s), matched to the videos in order.
    // Missing ones fall back to YouTube's thumbnail.
    const videoThumbnails = [].concat(project.videoThumbnail || [])

    const photos = (project.photos || []).map((photo, i) => {
        // Optional per-photo text ("caption" still works as an older name)
        const description = photo.description || photo.caption
        // Plain text for screen readers: drop the **bold** markers
        const alt = description
            ? description.replace(/\*\*/g, "")
            : `${project.name} photo ${i + 1}`
        return(
            <figure className="GalleryItem" key={photo.imageLink + i}>
                <ZoomableImage
                    className="GalleryImg"
                    src={thumbImage(photo.imageLink)}
                    fullSrc={fullImage(photo.imageLink)}
                    alt={alt}
                    description={description}
                    onOpen={setViewing}
                />
                {description && <figcaption className="GalleryCaption"><FormattedText text={description}/></figcaption>}
            </figure>
        )
    })

    return(
        <div className="subpage ProjectPage">
            <p className="Title">{project.name}</p>
            {(project.year || longDescription || project.link) && (
                // Same translucent box as the About page text, for readability
                <div className="AllText ProjectInfo">
                    {project.year && <div className="ProjectYear">{project.year}</div>}
                    {longDescription && <p className="ProjectDescription"><FormattedText text={longDescription}/></p>}
                    {project.link && (project.link.startsWith("/") ? (
                        <Link className="ProjectLink" to={project.link}>View more</Link>
                    ) : (
                        <a className="ProjectLink" href={project.link}>View more</a>
                    ))}
                </div>
            )}
            {videos.map((url, i) => (
                <VideoPoster
                    key={url + i}
                    url={url}
                    thumbnail={videoThumbnails[i]}
                    title={`${project.name} video${videos.length > 1 ? ` ${i + 1}` : ""}`}
                    onOpen={setViewing}
                />
            ))}
            {photos.length > 0 && (
                <div className="Gallery">
                    {photos}
                </div>
            )}
            <BackButton text="Back"/>
            {viewing && <ImageViewer image={viewing} onClose={closeViewer}/>}
        </div>
    )
}

export default ProjectPage;
