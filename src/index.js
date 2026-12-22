import React from 'react';
import ReactDOM from 'react-dom';
import { Provider } from 'react-redux';
import store, { actionFact } from './Store/store';
import App from './Containers/App';
import { fetchOptionObj } from './Util/util'
import './index.css';

// %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%      FETCHING ASYMPTOTE VERSION
// %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%      SETTING USER DIR & PINGING
// %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
let pingMilliseconds = 600000;
let timeIntervalID = ""

window.asyWebApplication = {
  setProjection: function (asyCode) {
    const id = store.getState().selectedWorkspace.id;
    store.dispatch(actionFact.setAsyProjection(id, asyCode));
  },
  getProjection: function () {
    const id = store.getState().selectedWorkspace.id;
    const workspaces = store.getState().workspaces;
    for (const workspace of workspaces) {
      if (workspace.id === id) {
        return workspace.codeToAppend;
      }
    }
  }
}

const connectionRequest = {
  reqType: "usrConnect"
};
const makePingRequest = () => ({
  reqType: "ping",
  id: store.getState().usrID
});


window.addEventListener('load', (event) => {
  fetch('/', {...fetchOptionObj.postJson, body: JSON.stringify(connectionRequest)})
    .then((resObj) => resObj.json())
    .then((responseContent) => {
      ReactDOM.render(
        <Provider store={store}>
          <App id={responseContent.usrID} asyVersion={responseContent.asyVersion} />
        </Provider>,
        document.getElementById('root')
      );
      if (responseContent.usrConnectStatus === "UDIC") {
        timeIntervalID = setInterval(() => {
        fetch('/',{...fetchOptionObj.postJson, body: JSON.stringify(makePingRequest())}).then(() => {})
      }, pingMilliseconds)
    }
  });
})

// Chrome blocks `unload` handlers under the permissions policy that is retiring
// it, so an `unload` listener here never runs and the client directory lingers
// until `pruneClients` collects it. `pagehide` is the replacement: it fires on
// navigation and when the page enters the back/forward cache, and
// `navigator.sendBeacon` is built to outlive the page that calls it.
window.addEventListener("pagehide", (event) => {
  // A page frozen into the bfcache can come straight back, and this client would
  // then be deleted under a user who is still looking at it. Only a departure
  // that will not be resumed removes it.
  if (event.persisted) return;
  const id = store.getState().usrID;
  navigator.sendBeacon('/delete', `deleteReq&${id}`);
});
