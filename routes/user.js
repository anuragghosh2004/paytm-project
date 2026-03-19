const express = require("express");
const userRouter = express.Router();
const jwt = require("jsonwebtoken");
const {User,Account} =require("../db");
const { authMiddleware } = require("../middleware");
const { JWT_Secret } =require("../config") ;
const zod = require("zod");
const zodSchema = zod.object({
    username:zod.string().email(),
    firstName:zod.string(),
    lastName:zod.string(),
    password:zod.string()
})
userRouter.post("/signup",async(req,res)=>{
const input = req.body ;
const check = zodSchema.safeParse(input);
if(!check.success){
    res.json({
        message:"email already taken or incorect inputs"
    })
}
const checkDatabase = await User.findOne({username :input.username});
if(checkDatabase){
    res.json({
        message:"teh email already exists"
    })
}
const user =await User.create({
    username:input.username,
    firstName:input.firstName,
    password:input.password,
    lastName:input.lastName

})
const userid =user._id;
await Account.create({
    userid:userid,
    balance:1+Math.random()*10000
})
const token=  jwt.sign({userid},JWT_Secret);

res.json({
    message:"user created successfully",
    token:token
})
})
 const zod1 = zod.object({
    username:zod.string().email(),
   password:zod.string()

 })
userRouter.post("/signin",async(req,res)=>{
    const input = req.body;
    const check = zod1.safeParse(input);
    if(!check.success){
        res.json({
            message:"error while loging in "
        })
    }
    const user = await User.findOne({
        username:input.username,
        password:input.password
    })
if(user){
    const token = jwt.sign({userid:user._id},JWT_Secret);
    res.json({
        token:token
    })
}
res.json({
    message:'error while loging '
})

})
const zos = zod.object({
password: zod.string().optional(),
    firstName: zod.string().optional(),
    lastName: zod.string().optional()
})

userRouter.put("/",authMiddleware,async(req,res)=>{
const input = req.body;
const check = zos.safeParse(input);
if(!check.success){
    res.json({
        message:"error whiel updating "
    })
}
await User.updateOne({_id:req.userid},req.body);
res.json({
    message:"user successfully updated"
})
})

userRouter.get("/bulk",async(req,res)=>{
    const filter = req.query.filter || "";
    const user =await User.find({
        $or:[{
            firstName:{
                "$regex":filter
            }
        },{
            lastName:{
                "$regex":filter
            }
        }]
    })
    res.json({
        user: user.map(user => ({
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            _id: user._id
        }))
    })
})

module.exports=userRouter;
