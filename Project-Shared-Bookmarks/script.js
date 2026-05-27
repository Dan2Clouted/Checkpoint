// This is a placeholder file which shows how you can access functions defined in other files.
// It can be loaded into index.html.
// You can delete the contents of the file once you have understood how it works.
// Note that when running locally, in order to open a web page which uses modules, you must serve the directory over HTTP e.g. with https://www.npmjs.com/package/http-server
// You can't open the index.html file using a file:// URL.

import { getUserIds } from "./storage.js";
import { getData } from "./storage.js";
import { setData } from "./storage.js";

window.addEventListener("DOMContentLoaded", function () {
  const userIds = getUserIds();
  for (let i = 0; i < userIds.length; i++) {
    const option = document.createElement("option");
    option.innerText = userIds[i];
    option.value = userIds[i];
    document.querySelector("#bookmark-user").appendChild(option);
  }

  document
    .querySelector("#bookmark-user")
    .addEventListener("change", function (event) {
      const userData = getData(event.target.value);
      if (userData.length === 0) {
        document.querySelector("#no-bookmarks").innerText =
          "No bookmarks for this user";
        document.querySelector("#bookmark-list").innerHTML = "";
      } else {
        document.querySelector("#no-bookmarks").innerText = "";
        displayBookmarks(userData.reverse(), event.target.value);
      }
    });

  document
    .querySelector("#bookmark-form")
    .addEventListener("submit", function (event) {
      event.preventDefault();
      const userId = document.querySelector("#bookmark-user").value;
      if (!userId) {
        document.querySelector("#no-bookmarks").innerText =
          "Please select a user";
        return;
      }

      const url = document.querySelector("#url").value;
      if (!url.startsWith("http://") && !url.startsWith("https://")) {
        alert("Please enter a valid URL starting with http:// or https://");
        return;
      }
      const entry = {
        title: document.querySelector("#title").value,
        url: document.querySelector("#url").value,
        description: document.querySelector("#description").value,
        timestamp: Date.now(),
        likes: 0,
      };
      const data = getData(userId) || [];
      data.push(entry);
      setData(userId, data);
      displayBookmarks(data.slice().reverse(), userId);
      document.querySelector("#title").value = "";
      document.querySelector("#url").value = "";
      document.querySelector("#description").value = "";
    });
});

function displayBookmarks(userData, userId) {
  const list = document.querySelector("#bookmark-list");
  list.innerHTML = "";
  for (let i = 0; i < userData.length; i++) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    const description = document.createElement("p");
    const timestamp = document.createElement("span");
    const clipboardButton = document.createElement("button");
    const likeButton = document.createElement("button");

    link.href = userData[i].url;
    link.target = "_blank";
    link.innerText = userData[i].title;

    description.innerText = userData[i].description;
    timestamp.innerText = ` (added on ${new Date(userData[i].timestamp).toLocaleString()})`;

    clipboardButton.innerText = "Copy URL";
    clipboardButton.addEventListener("click", function () {
      navigator.clipboard.writeText(userData[i].url);
    });

    likeButton.innerText = `Likes: ${userData[i].likes || 0}`;
    likeButton.addEventListener("click", function () {
      userData[i].likes = (userData[i].likes || 0) + 1;
      likeButton.innerText = `Likes: ${userData[i].likes}`;
      setData(userId, userData);
    });

    item.appendChild(link);
    item.appendChild(description);
    item.appendChild(timestamp);
    item.appendChild(likeButton);
    item.appendChild(clipboardButton);
    list.appendChild(item);
  }
}
