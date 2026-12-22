import React from 'react';
import cssStyle from './Output.module.css';
import { connect } from 'react-redux';
import { workspaceInspector } from '../../Util/util';

// %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%     REACT-REDUX CONNECTION
const ContainerConstructor = connect((store) => ({ workspaces: store.workspaces, selectedWorkspace: store.selectedWorkspace }), {})

// %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%     EDITOR COMPONENT
const Output = ContainerConstructor((props) => {
  const currentWorkspace = workspaceInspector(props);

  if (currentWorkspace.id !== null) {
    if (currentWorkspace.output.responseType === "ERROR") {
      const output = currentWorkspace.output;
      // Build the full error message with all available diagnostic info
      let errorDetails = output.errorText || "";
      if (output.errorContent) {
        errorDetails += "\n" + output.errorContent;
      }
      if (output.stderr && output.stderr !== "") {
        errorDetails += (errorDetails ? "\n" : "") + output.stderr;
      }
      if (output.stdout && output.stdout !== "") {
        errorDetails += (errorDetails ? "\n" : "") + output.stdout;
      }
      return (
        <div className={cssStyle.outputElse}>
          <div>
            <h4> Error: </h4>
            <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0 }}> {errorDetails} </pre>
          </div>
        </div>
      )
    } else if (currentWorkspace.output.responseType === "CLEARED") {
      return (
        <div className={cssStyle.outputPreview} />
      )

    } else {
      // A run rewrites the same file, so the frame needs a different URL when the
      // output was updated and the same one otherwise -- a leading space did that
      // by accident, at the cost of a malformed URL. A query parameter does it
      // properly, and matters more now that each load is a fresh document: a canvas
      // keeps one context type for life, so a reused or restored frame can never
      // become WebGPU.
      const path = currentWorkspace.output.path;
      const src = currentWorkspace.output.isUpdated
        ? path + (path.indexOf("?") === -1 ? "?" : "&") + "asyUpdate=1"
        : path;
      return (
        <iframe id="outFrame" className={cssStyle.outputPreview} src={src}
          width="100%" height="100%" title="outputFrame" frameBorder="0" />
      )
    }
  } else {
    return (
      <div className={cssStyle.outputPreview} />
    )
  }
})

export default Output;
