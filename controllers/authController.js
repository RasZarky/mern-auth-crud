const User = require("../models/userModel");
const { doHash, doHashValidation, hmacProcess } = require("../utils/hashing");
const { signupSchema, signinSchema, acceptCodeSchema, changePasswordSchema, acceptFPCodeSchema } = require("../middlewares/validator");
const jwt  = require("jsonwebtoken");
const transport = require("../middlewares/sendMail");

exports.signup = async (req, res) => {
  
  const { email, password } = req.body;
  try {
    const {error, value} = signupSchema.validate({email, password});
    if (error) {
      return res
        .status(401)
        .json({ success: false, message: error.details[0].message });
    }
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(401).json({ message: "Email already in use" });
    }
    // Hash password
    const hashedPassword = await doHash(password, 12);
    // Create user
    const newUser = new User({
      email,
      password: hashedPassword,
    });
    const result = await newUser.save();
    result.password = undefined; // Hide password in response
    res.status(201).json({ success: true, message: "User created successfully", result });
  } catch (error) {
    console.error("Error during signup:", error);
    res.status(500).json({ message: "Server error" });
  }

}; 

exports.signin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const {error, value} = signinSchema.validate({email, password}); 
    if (error) {
      return res
        .status(401)
        .json({ success: false, message: error.details[0].message });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    const result = await doHashValidation(password, user.password);
    if (!result) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    const token = jwt.sign({
      userId: user._id,
      email: user.email,
      verified: user.verified
    }, process.env.TOKEN_SECRET, { expiresIn: '8h' });

    res.cookie('Authorization', 'Bearer ' + token, { httpOnly: process.env.NODE_ENV === 'production', secure: process.env.NODE_ENV === 'production', expires: new Date(Date.now() + 8 * 3600000)

     }).json({
      success: true,
      message: "Signin successful",
      token,
      user: {
        id: user._id,
        email: user.email,
        verified: user.verified
      },
      token
     });
  

  } catch (error) {
    console.error("Error during signin:", error);
    res.status(500).json({ message: "Server error" });
  }
}

exports.signout = (req, res) => {
  res.clearCookie('Authorization').json({ success: true, message: "Signout successful" });
}

exports.sendVerificationCode = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }      
    if (user.verified) {
      return res.status(400).json({ success: false, message: "User already verified" });
    }

    // Generate verification code
    const codeValue = Math.floor(100000 + Math.random() * 900000).toString();
    let info = await transport.sendMail({
      from: process.env.NODE_SEND_EMAIL,
      to: user.email,
      subject: "Email Verification Code",
      html: `<p>Your verification code is: <b>${codeValue}</b></p>`

    });

    if (info.accepted[0] === user.email) {
      
      const hashCodeValue = hmacProcess(codeValue, process.env.HMAC_SECRET);
      user.evrificationCode = hashCodeValue;
      user.verificationCodeValidation = Date.now();
      user.save();
      res.status(200).json({ success: true, message: "Verification code sent to email" });
    }

    res.status(400).json({ success: false, message: "Failed to send verification code" });
   } catch (error) {
    console.error("Error sending verification code:", error);
    res.status(500).json({ message: "Server error" });
    }
}

exports.verifyEmail = async (req, res) => {
  const { email, code } = req.body;
  try {
    const { error, value } = acceptCodeSchema.validate({ email, code });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const cadeValue = code.toString();
    const user = await User.findOne({ email }).select("+evrificationCode +verificationCodeValidation");
    if (!user) {     
      return res.status(404).json({ success: false, message: "User not found" });
    } 
    if (user.verified) {
      return res.status(400).json({ success: false, message: "User already verified" });
    }
    if (!user.evrificationCode || !user.verificationCodeValidation) {
      return res.status(400).json({ success: false, message: "No verification code found. Please request a new one." });
    }
    if (Date.now() - user.verificationCodeValidation > 10 * 60 * 1000) {
      return res.status(400).json({ success: false, message: "Verification code expired. Please request a new one." });
    }
    const hashCodeValue = hmacProcess(code, process.env.HMAC_SECRET);
    if (hashCodeValue !== user.evrificationCode) {
      return res.status(400).json({ success: false, message: "Invalid verification code" });
    }
    user.verified = true;
    user.evrificationCode = undefined;  
    user.verificationCodeValidation = undefined;
    await user.save();
    res.status(200).json({ success: true, message: "Email verified successfully"});
  }
    catch (error) {
      console.error("Error verifying email:", error);
      res.status(500).json({ message: "Server error" });
    }
}

exports.changePassword = async (req, res) => {
  const {userId, verified} = req.user;
  const { oldPassword, newPassword } = req.body;

  try {
    const { error, value } = changePasswordSchema.validate({ oldPassword, newPassword });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    if (!verified) {
      return res.status(401).json({ success: false, message: "Email not verified" });
    }

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Old and new passwords are required" });
    }
  

    const user = await User.findById(userId).select("+password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const isMatch = await doHashValidation(oldPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Old password is incorrect" });
    }

    user.password = await doHash(newPassword, 12);
    await user.save();
    res.status(200).json({ success: true, message: "Password changed successfully" });
  } catch (error) {
    console.error("Error changing password:", error);
    res.status(500).json({ message: "Server error" });
  }
}

exports.sendForgotPasswordCode = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }   
    if (!user.verified) {
      return res.status(400).json({ success: false, message: "Email not verified" });
    }

    // Generate forgot password code
    const codeValue = Math.floor(100000 + Math.random() * 900000).toString();
    let info = await transport.sendMail({
      from: process.env.NODE_SEND_EMAIL,
      to: user.email,
      subject: "Forgot Password Code",
      html: `<p>Your forgot password code is: <b>${codeValue}</b></p>`

    }); 
    if (info.accepted[0] === user.email) {
      const hashCodeValue = hmacProcess(codeValue, process.env.HMAC_SECRET);
      user.forgotPasswordCode = hashCodeValue;
      user.forgotPasswordCodeValidation = Date.now();
      user.save();
      res.status(200).json({ success: true, message: "Forgot password code sent to email" });
    }
    res.status(400).json({ success: false, message: "Failed to send forgot password code" });
   } catch (error) {
    console.error("Error sending forgot password code:", error);
    res.status(500).json({ message: "Server error" });
    }
}

exports.verifyForgotPasswordCode = async (req, res) => {
  const { email, code, newPassword} = req.body;
  try {
    const { error, value } = acceptFPCodeSchema.validate({ email, code, newPassword });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const cadeValue = code.toString();
    const user = await User.findOne({ email }).select("+forgotPasswordCode +forgotPasswordCodeValidation");
    if (!user) {     
      return res.status(404).json({ success: false, message: "User not found" });
    } 
    if (!user.forgotPasswordCode || !user.forgotPasswordCodeValidation) {
      return res.status(400).json({ success: false, message: "No forgot password code found. Please request a new one." });
    }
    if (Date.now() - user.forgotPasswordCodeValidation > 10 * 60 * 1000) {
      return res.status(400).json({ success: false, message: "Forgot password code expired. Please request a new one." });
    }
    // const hashCodeValue = hmacProcess(code, process.env.HMAC_SECRET);
    // if (hashCodeValue !== user.forgotPasswordCode) {
    //   return res.status(400).json({ success: false, message: "Invalid forgot password code" });
    // }
    user.forgotPasswordCode = undefined;  
    user.forgotPasswordCodeValidation = undefined;
    await user.save();
    res.status(200).json({ success: true, message: "Forgot password code verified successfully"});
  }
    catch (error) {
      console.error("Error verifying forgot password code:", error);
      res.status(500).json({ message: "Server error" });
    }
}

