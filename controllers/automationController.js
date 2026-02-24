

export async function postWebhook(req, res){
  try {
    console.log("Webhook Hit: ", req);
    
    return res.json({success:true, message:"Done!!!"});

  } catch (error) {
    console.log("Error ::: ", error);
    return res.json({success:false, message:"Internal Server Error"});
  }
}