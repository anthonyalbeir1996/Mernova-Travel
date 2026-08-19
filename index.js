const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;

const bookingsFile = path.join(__dirname, "bookings.json");
const inquiriesFile = path.join(__dirname, "inquiries.json");


// ==========================================
// HELPERS
// ==========================================

function readJsonFile(file) {
    try {
        if (!fs.existsSync(file)) {
            fs.writeFileSync(file, "[]", "utf8");
            return [];
        }

        const data = fs.readFileSync(file, "utf8");

        if (!data.trim()) {
            return [];
        }

        return JSON.parse(data);

    } catch (error) {
        console.error("READ JSON ERROR:", error);
        return [];
    }
}


function saveJsonFile(file, data) {
    fs.writeFileSync(
        file,
        JSON.stringify(data, null, 2),
        "utf8"
    );
}


function sendJson(res, statusCode, data) {
    res.writeHead(statusCode, {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
    });

    res.end(JSON.stringify(data));
}


// ==========================================
// SERVER
// ==========================================

const server = http.createServer((req, res) => {

    console.log(
        `${req.method} ${req.url}`
    );


    // ======================================
    // CORS / OPTIONS
    // ======================================

    if (req.method === "OPTIONS") {

        res.writeHead(204, {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods":
                "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers":
                "Content-Type"
        });

        res.end();

        return;
    }


    // ======================================
    // BOOKING API
    // ======================================

    if (
        req.method === "POST" &&
        req.url === "/api/bookings"
    ) {

        let body = "";

        req.on("data", chunk => {
            body += chunk.toString();
        });


        req.on("end", () => {

            try {

                const booking =
                    JSON.parse(body);


                console.log("");
                console.log("==============================");
                console.log("NEW BOOKING RECEIVED");
                console.log("==============================");
                console.log(booking);


                const bookings =
                    readJsonFile(
                        bookingsFile
                    );


                bookings.push({
                    ...booking,
                    created_at:
                        new Date().toISOString()
                });


                saveJsonFile(
                    bookingsFile,
                    bookings
                );


                console.log(
                    "BOOKING SAVED!"
                );

                console.log("==============================");
                console.log("");


                sendJson(
                    res,
                    200,
                    {
                        success: true,
                        message:
                            "Booking saved successfully"
                    }
                );


            } catch (error) {

                console.error(
                    "BOOKING ERROR:",
                    error
                );


                sendJson(
                    res,
                    500,
                    {
                        success: false,
                        message:
                            "Could not save booking"
                    }
                );

            }

        });

        return;
    }


    // ======================================
    // INQUIRY API
    // ======================================

    if (
        req.method === "POST" &&
        req.url === "/api/inquiries"
    ) {

        let body = "";

        req.on("data", chunk => {
            body += chunk.toString();
        });


        req.on("end", () => {

            try {

                const inquiry =
                    JSON.parse(body);


                console.log("");
                console.log("==============================");
                console.log("NEW INQUIRY RECEIVED");
                console.log("==============================");
                console.log(inquiry);


                const inquiries =
                    readJsonFile(
                        inquiriesFile
                    );


                inquiries.push({
                    ...inquiry,
                    created_at:
                        new Date().toISOString()
                });


                saveJsonFile(
                    inquiriesFile,
                    inquiries
                );


                console.log(
                    "INQUIRY SAVED!"
                );

                console.log("==============================");
                console.log("");


                sendJson(
                    res,
                    200,
                    {
                        success: true,
                        message:
                            "Inquiry saved successfully"
                    }
                );


            } catch (error) {

                console.error(
                    "INQUIRY ERROR:",
                    error
                );


                sendJson(
                    res,
                    500,
                    {
                        success: false,
                        message:
                            "Could not save inquiry"
                    }
                );

            }

        });

        return;
    }


    // ======================================
    // SERVE WEBSITE FILES
    // ======================================

    let requestedFile =
        req.url.split("?")[0];


    if (requestedFile === "/") {
        requestedFile = "/index.html";
    }


    // Prevent directory traversal
    const safePath =
        path.normalize(requestedFile)
            .replace(/^(\.\.[\/\\])+/, "");


    const filePath =
        path.join(
            __dirname,
            safePath
        );


    fs.readFile(
        filePath,
        (error, data) => {

            if (error) {

                console.log(
                    "File not found:",
                    requestedFile
                );


                res.writeHead(404, {
                    "Content-Type":
                        "text/plain"
                });


                res.end(
                    "Page not found"
                );


                return;
            }


            // ==================================
            // CONTENT TYPE
            // ==================================

            let contentType =
                "text/plain";


            if (
                requestedFile.endsWith(
                    ".html"
                )
            ) {
                contentType =
                    "text/html";
            }


            else if (
                requestedFile.endsWith(
                    ".css"
                )
            ) {
                contentType =
                    "text/css";
            }


            else if (
                requestedFile.endsWith(
                    ".js"
                )
            ) {
                contentType =
                    "application/javascript";
            }


            else if (
                requestedFile.endsWith(
                    ".json"
                )
            ) {
                contentType =
                    "application/json";
            }


            else if (
                requestedFile.endsWith(
                    ".jpg"
                ) ||
                requestedFile.endsWith(
                    ".jpeg"
                )
            ) {
                contentType =
                    "image/jpeg";
            }


            else if (
                requestedFile.endsWith(
                    ".png"
                )
            ) {
                contentType =
                    "image/png";
            }


            else if (
                requestedFile.endsWith(
                    ".svg"
                )
            ) {
                contentType =
                    "image/svg+xml";
            }


            else if (
                requestedFile.endsWith(
                    ".ico"
                )
            ) {
                contentType =
                    "image/x-icon";
            }


            res.writeHead(200, {
                "Content-Type":
                    contentType
            });


            res.end(data);

        }
    );

});


// ==========================================
// START SERVER
// ==========================================

server.listen(
    PORT,
    "0.0.0.0",
    () => {

        console.log("");
        console.log("==============================");
        console.log("ELITE TRAVEL SERVER STARTED");
        console.log("==============================");
        console.log("PORT:", PORT);
        console.log("==============================");
        console.log("");

    }
);