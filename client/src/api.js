import axios from "axios";

// Replace with your backend URL if running on different port
const API = axios.create({ baseURL: "http://localhost:5000/api" });

export default API;
