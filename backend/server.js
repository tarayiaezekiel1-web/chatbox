const express= require("express")
const cors= require("cors")
const chatRoutes=require("./routes/chatRoutes")
require("dotenv").config()

const app= express()

//Middleware
app.use(cors());
app.use(express.json())


//Test route
app.get("/",(req,res)=>{
    res.json({
        success:true,
        message:"mini chatbox API is running!"
    })
})
//chat routes
app.use("/api/chat",chatRoutes)

const PORT = process.env.PORT || 5000

app.listen(PORT,()=>{
    console.log('server running on port ${PORT}')
})