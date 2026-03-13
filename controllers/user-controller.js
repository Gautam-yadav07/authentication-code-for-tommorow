import bcrypt from 'bcryptjs'
import { User } from '../model/user-model.js';
import { generateToken ,generateRefreshToken} from '../utils/generateTokens.js';
import jwt from 'jsonwebtoken'

export const register = async(req,res)=>{
    try {
        const {email, password , name} = req.body;

        if(!email || !password || !name){
            return res.status(400).json({
                success:false,
                message:"All the feilds are required"
            })
        }

        const existingUser = await User.findOne({email})
        if(existingUser){
            return res.status(409).json({
                success:false,
                message:"User already exist with this email"
            })
        }

        const hashedPassword = await bcrypt.hash(password,10);

        const user = new User({
            email,
            password:hashedPassword,
            name,
        })
        await user.save();

        return res.status(201).json({
            success:true,
            message:'User Register Successfully',
            data:user
        })
        
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Internal server error",
            error:error.message
        })
        
    }
}

export const login = async(req, res)=>{
    try {
        const {email, password} = req.body;
        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({
                success:false,
                message:"User is not registerd"
            });


        }

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch){
            return res.status(400).json({
                success:false,
                message:"Invalid Credentials"
            })
        }

        const token = generateToken(user._id)
        const refreshToken = generateRefreshToken(user._id)

        user.refreshToken = refreshToken
        await user.save()

       
        const accessOption={
            httpOnly:true,
            secure:false,
            maxAge:60*1000
        }

        const refreshOption = {
            httpOnly:true,
            secure:false,
            maxAge: 7*24*60*60*1000
        }
        res.cookie("token", token, accessOption).cookie("refreshToken", refreshToken, refreshOption)
         res.status(200).json({
            success:true,
            token,
            refreshToken
        })
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Internal server error",
            error:error.message

        })
    }
}

export const refreshToken=async(req, res)=>{
    try{
        const {refreshToken} = req.body;
        if(!refreshToken){
            return res.status(401).json({
                success:false,
                message:"Refresh token is required"
            })
        }

        const decoded = jwt.verify(refreshToken, process.env.SECRET_KEY);
        const user = await User.findById(decoded.userId);

        if(!user || user.refreshToken !==refreshToken){
            return res.status(400).json({
                success:false,
                message:"Invalid refresh token"
            })
        }

        const newToken = generateToken(user._id)
        res.json({
            token:newToken
        })
    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Internal server error",
            error:error.message
        })
    }
}