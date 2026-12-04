const sendMessage=async(req,res)=>{

    try{
        const{message}=req.body

        if(!message || !message.trim()){
            return res.status(400).json({
                success:false,
                message:"message is required"
            })
        }
        //temporary response for testing
        const reply=`you said ${message}`

        res.status(200).json({
            success:true,
            reply
        })
    }catch(error){
        res.status(500).json({
            success:false,
            message:"something went wrong"
        })
    }
}
module.exports={sendMessage}