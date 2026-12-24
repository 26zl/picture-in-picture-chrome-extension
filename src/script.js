// Copyright 2018 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

// Modified by 26zl (2026): videos in open shadow roots are found, and disablePictureInPicture is cleared
// for the duration of an explicit request. See README.md.

// Some players keep their <video> inside an open shadow root, where document.querySelectorAll cannot see it.
// Closed shadow roots are not reachable from script.
function findAllVideos() {
  const videos = Array.from(document.querySelectorAll('video'));
  const collect = root => {
    for (const element of root.querySelectorAll('*')) {
      if (element.shadowRoot) {
        videos.push(...element.shadowRoot.querySelectorAll('video'));
        collect(element.shadowRoot);
      }
    }
  };
  collect(document);
  return videos;
}

function findLargestPlayingVideo(allowDisabled = true) {
  const videos = findAllVideos()
    .filter(video => video.readyState != 0)
    .filter(video => allowDisabled || !video.disablePictureInPicture)
    .sort((v1, v2) => {
      const v1Rect = v1.getClientRects()[0]||{width:0,height:0};
      const v2Rect = v2.getClientRects()[0]||{width:0,height:0};
      return ((v2Rect.width * v2Rect.height) - (v1Rect.width * v1Rect.height));
    });

  if (videos.length === 0) {
    return;
  }

  return videos[0];
}

// allowDisabled is true for the whole PiP session when the video the user sent to PiP carried the flag, so
// followers that the site flags as well (the next episode in a new player) are followed; otherwise flagged
// followers are skipped. Each video gets its own value back when it leaves PiP.
async function requestPictureInPicture(video, allowDisabled = video.disablePictureInPicture) {
  // Sites such as Disney+ set disablePictureInPicture on their player. The user asked for PiP
  // explicitly by triggering this extension, so the hint is cleared until PiP ends.
  const wasDisabled = video.disablePictureInPicture;
  video.disablePictureInPicture = false;
  try {
    await video.requestPictureInPicture();
  } catch (error) {
    video.disablePictureInPicture = wasDisabled;
    throw error;
  }
  video.setAttribute('__pip__', true);
  video.addEventListener('leavepictureinpicture', event => {
    video.removeAttribute('__pip__');
    video.disablePictureInPicture = wasDisabled;
  }, { once: true });
  new ResizeObserver((entries, observer) => maybeUpdatePictureInPictureVideo(entries, observer, allowDisabled)).observe(video);
}

function maybeUpdatePictureInPictureVideo(entries, observer, allowDisabled) {
  const observedVideo = entries[0].target;
  if (!findAllVideos().some(video => video.hasAttribute('__pip__'))) {
    observer.unobserve(observedVideo);
    return;
  }
  const video = findLargestPlayingVideo(allowDisabled);
  if (video && !video.hasAttribute('__pip__')) {
    observer.unobserve(observedVideo);
    requestPictureInPicture(video, allowDisabled).catch(() => {});
  }
}

(async () => {
  const video = findLargestPlayingVideo();
  if (!video) {
    return;
  }
  if (video.hasAttribute('__pip__')) {
    document.exitPictureInPicture();
    return;
  }
  await requestPictureInPicture(video);
})();
