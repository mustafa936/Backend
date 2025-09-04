const http = require("http");
const url = require("url");

let data = [];
let idCounter = 1;

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const method = req.method;
  const pathname = parsedUrl.pathname;

  const sendJSON = (statusCode, body) => {
    res.writeHead(statusCode, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };

  const getRequestBody = (callback) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      try {
        const parsed = JSON.parse(body);
        callback(null, parsed);
      } catch (err) {
        callback(err);
      }
    });
  };

  if (method === "POST" && pathname === "/items") {
    getRequestBody((err, body) => {
      if (err || !body.name) {
        return sendJSON(400, { error: 'Invalid JSON or missing "name"' });
      }
      const newItem = { id: idCounter++, name: body.name };
      data.push(newItem);
      sendJSON(201, newItem);
    });
  } else if (method === "GET" && pathname === "/items") {
    sendJSON(200, data);
  } else if (method === "PUT" && pathname.startsWith("/items/")) {
    const id = parseInt(pathname.split("/")[2]);
    const itemIndex = data.findIndex((item) => item.id === id);
    if (itemIndex === -1) {
      return sendJSON(404, { error: "Item not found" });
    }

    getRequestBody((err, body) => {
      if (err || !body.name) {
        return sendJSON(400, { error: 'Invalid JSON or missing "name"' });
      }
      data[itemIndex].name = body.name;
      sendJSON(200, data[itemIndex]);
    });
  } else if (method === "DELETE" && pathname.startsWith("/items/")) {
    const id = parseInt(pathname.split("/")[2]);
    const itemIndex = data.findIndex((item) => item.id === id);
    if (itemIndex === -1) {
      return sendJSON(404, { error: "Item not found" });
    }
    const deletedItem = data.splice(itemIndex, 1);
    sendJSON(200, { message: "Item deleted", item: deletedItem[0] });
  } else {
    sendJSON(404, { error: "Route not found" });
  }
});

const PORT = 4000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
