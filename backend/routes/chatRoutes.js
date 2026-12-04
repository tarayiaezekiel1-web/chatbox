const express= require("express")
const router= express.Router()

const {sendMessage}=require("../controllers/chatcontroller")

router.post("/",sendMessage)

module.exports=router