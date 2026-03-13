import jwt from 'jsonwebtoken'

export const authMiddleware = (req,res, next)=>{
    try{
        const auth = req.headers.authorization;

       if(auth){
        return res.status(401).json({
            success:false,
            message:"No token provided"
        })
       }
        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.SECRET_KEY);

        req.user = decoded
        next();
    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Internal server error",
            error:error.message
        })

    }
}