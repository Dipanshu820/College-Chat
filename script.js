
    let currentUser = localStorage.getItem("campusUserId") || "";
    let currentCollege = "";
    let currentGroup = "";
    let storageKey = "";

    function generateRandomID() {
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      let result = "STU-";

      for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }

      return result;
    }

    function joinGroup() {
      const college = document.getElementById("collegeName").value.trim();
      const group = document.getElementById("groupName").value.trim();
      const pass = document.getElementById("groupPass").value.trim();

      if (!college || !group || !pass) {
        alert("Please fill all fields.");
        return;
      }

      if (!currentUser) {
        currentUser = generateRandomID();
        localStorage.setItem("campusUserId", currentUser);
      }
      currentCollege = college;
      currentGroup = group;

      storageKey = `${college}_${group}_${pass}`;

      document.getElementById("dashboard").style.display = "grid";

      document.getElementById("userId").innerText = currentUser;
      document.getElementById("avatar").innerText = currentUser.substring(0,2);

      document.getElementById("chatGroupTitle").innerText = group;
      document.getElementById("chatInfo").innerText = "Anonymous College Discussion Room";

      document.getElementById("collegeTag").innerText = college;
      document.getElementById("currentGroup").innerText = group;

      loadMessages();
      loadHistory();

      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: 'smooth'
      });
    }

    function sendMessage() {
      const input = document.getElementById("messageInput");
      const text = input.value.trim();

      if (!text) return;

      const messageData = {
        user: currentUser,
        text: text,
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })
      };

      let messages = JSON.parse(localStorage.getItem(storageKey)) || [];
      messages.push(messageData);

      localStorage.setItem(storageKey, JSON.stringify(messages));

      displayMessage(messageData, true);
      saveHistory(text);

      input.value = "";
    }

    function displayMessage(data, isSelf = false) {
      const messagesDiv = document.getElementById("messages");

      const message = document.createElement("div");
      message.classList.add("message");
      message.classList.add(isSelf ? "self" : "other");

      message.innerHTML = `
        <strong>${data.user}</strong>
        <div>${data.text}</div>
        <span class="time">${data.time}</span>
      `;

      messagesDiv.appendChild(message);

      messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    function loadMessages() {
      const messagesDiv = document.getElementById("messages");
      messagesDiv.innerHTML = "";

      let messages = JSON.parse(localStorage.getItem(storageKey)) || [];

      if (messages.length === 0) {
        const welcome = {
          user: "SYSTEM",
          text: `Welcome to ${currentGroup} of ${currentCollege}! Start chatting anonymously.`,
          time: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          })
        };

        messages.push(welcome);
        localStorage.setItem(storageKey, JSON.stringify(messages));
      }

      messages.forEach(msg => {
        const self = msg.user === currentUser;
        displayMessage(msg, self);
      });
    }

    function saveHistory(message) {
      let history = JSON.parse(localStorage.getItem("chatHistory")) || [];

      history.unshift({
        group: currentGroup,
        message: message
      });

      history = history.slice(0, 10);

      localStorage.setItem("chatHistory", JSON.stringify(history));

      loadHistory();
    }

    function loadHistory() {
      const historyList = document.getElementById("historyList");
      historyList.innerHTML = "";

      let history = JSON.parse(localStorage.getItem("chatHistory")) || [];

      history.forEach(item => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${item.group}</strong><br>${item.message}`;
        historyList.appendChild(li);
      });
    }

    function uploadFile() {
      const fileInput = document.getElementById("fileUpload");
      const file = fileInput.files[0];

      if (!file) return;

      const messageData = {
        user: currentUser,
        text: `📎 Uploaded File: ${file.name}`,
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })
      };

      let messages = JSON.parse(localStorage.getItem(storageKey)) || [];
      messages.push(messageData);
      localStorage.setItem(storageKey, JSON.stringify(messages));

      displayMessage(messageData, true);
    }

    function sendEmoji(emoji) {
      document.getElementById("messageInput").value += emoji;
    }

    function logoutUser() {
      localStorage.removeItem("campusUserId");
      alert("Logged out successfully");
      location.reload();
    }

    function clearChats() {
      if (confirm("Clear all group chats?")) {
        localStorage.removeItem(storageKey);
        document.getElementById("messages").innerHTML = "";
      }
    }

    function changeProfileName() {
      const newName = prompt("Enter custom anonymous name", currentUser);

      if (newName && newName.trim() !== "") {
        currentUser = newName;
        localStorage.setItem("campusUserId", currentUser);
        document.getElementById("userId").innerText = currentUser;
        document.getElementById("avatar").innerText = currentUser.substring(0,2).toUpperCase();
      }
    }

    document.getElementById("messageInput").addEventListener("keypress", function(event) {
      if (event.key === "Enter") {
        sendMessage();
      }
    });
