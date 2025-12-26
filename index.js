const express = require("express");
const app = express();
const resultRouter = require("./routes/resultRouter"); 

app.use(express.json());
app.use("/result", resultRouter );

const PORT = 3000;

// SERVER 
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:3000`);
});

