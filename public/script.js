const socket = io();
let localStream;
let userName = "";
const roomId = "default-room";

const videoGrid = document.getElementById("videos");
const joinBtn = document.getElementById("joinBtn");
const shareBtn = document.getElementById("shareScreen");
const msgBox = document.getElementById("msgBox");
const sendBtn = document.getElementById("sendBtn");
const messages = document.getElementById("messages");

joinBtn.onclick = async () => {
  userName = document.getElementById("username").value || "Người dùng";
  localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  addVideoStream(localStream, userName + " (Bạn)");
  socket.emit("join-room", roomId, socket.id, userName);
};

shareBtn.onclick = async () => {
  const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
  addVideoStream(screenStream, userName + " (Màn hình)");
  socket.emit("screen-share", { id: socket.id, userName, stream: "shared" });
};

sendBtn.onclick = () => {
  const msg = msgBox.value;
  if (msg.trim() !== "") {
    socket.emit("message", msg);
    addMessage(userName + " (Bạn)", msg);
    msgBox.value = "";
  }
};

socket.on("message", ({ userName, msg }) => {
  addMessage(userName, msg);
});

socket.on("user-connected", (userId, name) => {
  addMessage("Hệ thống", name + " đã tham gia phòng.");
});

socket.on("user-disconnected", (userId) => {
  addMessage("Hệ thống", "Một người dùng đã rời phòng.");
});

socket.on("screen-share", (data) => {
  addMessage("Hệ thống", data.userName + " đang chia sẻ màn hình.");
});

function addVideoStream(stream, label) {
  const container = document.createElement("div");
  const video = document.createElement("video");
  video.srcObject = stream;
  video.autoplay = true;
  video.playsInline = true;
  container.appendChild(video);
  const caption = document.createElement("p");
  caption.innerText = label;
  container.appendChild(caption);
  videoGrid.appendChild(container);
}

function addMessage(sender, msg) {
  const div = document.createElement("div");
  div.textContent = sender + ": " + msg;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}
