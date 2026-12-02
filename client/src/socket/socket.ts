import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API;

const socket = io(SOCKET_URL, {
       autoConnect: true,
       withCredentials: true,
});

export default socket;