import React from "react";
import { Link } from "react-router-dom";
import "./FormattedText.css"

// Renders description text from the JSON data files with simple formatting:
//   new line:    "\n" in the JSON string        -> line break
//   blank line:  "\n\n"                          -> line break + empty line
//   bold:        **like this**
//   italic:      *like this*
//   link:        [link text](https://example.com)   (external site)
//                [link text](/plotter/baubles)      (page on this site)
// These can be combined, e.g. **[bold link](/about)** or *italic with **bold***.
//
// Builds React elements (no raw HTML), so text in the JSON can't inject markup.
function FormattedText(props){
    const text = props.text
    if (text === undefined || text === null || text === "") return null

    const lines = String(text).split("\n")
    return lines.map((line, i) => (
        <React.Fragment key={i}>
            {i > 0 && <br/>}
            {formatInline(line, `${i}`)}
        </React.Fragment>
    ))
}

// One token at a time, in priority order: **bold**, *italic*, [text](url).
// Italic needs the * right against the text (*word*, not "2 * 3 * 4").
// Bold may contain *italic* and italic may contain **bold**.
const TOKEN = /\*\*((?:[^*]|\*(?!\s)[^*]+(?<!\s)\*)+?)\*\*|\*(?!\s)((?:\*\*[^*]+\*\*|[^*])+?)(?<!\s)\*|\[([^\]]+)\]\(([^)\s]+)\)/g

function formatInline(text, keyPrefix){
    const out = []
    let last = 0
    for (const match of text.matchAll(TOKEN)){
        if (match.index > last) out.push(text.slice(last, match.index))
        const key = `${keyPrefix}-${match.index}`
        const [, bold, italic, linkText, url] = match
        if (bold !== undefined){
            out.push(<strong key={key}>{formatInline(bold, key)}</strong>)
        } else if (italic !== undefined){
            out.push(<em key={key}>{formatInline(italic, key)}</em>)
        } else {
            out.push(renderLink(linkText, url, key))
        }
        last = match.index + match[0].length
    }
    if (last < text.length) out.push(text.slice(last))
    return out
}

function renderLink(linkText, url, key){
    const content = formatInline(linkText, key)
    // Page on this site: use the router so it doesn't reload the whole site
    if (url.startsWith("/") && !url.startsWith("//")){
        return <Link key={key} className="TextLink" to={url}>{content}</Link>
    }
    // External links: only allow safe schemes (blocks e.g. "javascript:")
    if (/^(https?:|mailto:)/i.test(url)){
        return <a key={key} className="TextLink" href={url}>{content}</a>
    }
    // Anything else: show the text without a link
    return <React.Fragment key={key}>{content}</React.Fragment>
}

export default FormattedText
