const { createPostSchema } = require("../middlewares/validator");
const Post = require("../models/postModel");

exports.getPosts = async (req, res) => {
  const { page } = req.query;
  const postPerPage = 10;
  try {
    let pageNum = 0;
    if (page <= 1) {
      pageNum = 0;
    } else {
      pageNum = page - 1;
    }
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip(pageNum * postPerPage)
      .limit(postPerPage)
      .populate({path: 'userId', select: 'email'});

    res
      .status(200)
      .json({
        success: true,
        message: "posts fetched sucessfully",
        data: posts,
      });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.getSinglePost = async (req, res) => {
  const { _id } = req.query;
;
  try {

    const post = await Post.findOne({_id})
      .populate({path: 'userId', select: 'email'});
    if(!post){
      return res.status(404).json({ success: false, message: "Post not found" });
    }
    res
      .status(200)
      .json({
        success: true,
        message: "post fetched sucessfully",
        data: post,
      });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.createPost = async (req, res) => {
  const { title, description } = req.body;
  const userId = req.user.userId;

  try {
    const { error, value } = createPostSchema.validate({title, description, userId});
    if (error) {    
      return res.status(400).json({ success: false, message: error.details[0].message });
    }
    const newPost = new Post({
      title,
      description,
      userId
    });

    await newPost.save();

    res.status(201).json({ success: true, message: "Post created successfully", data: newPost });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

exports.updatePost = async (req, res) => {
  const { _id } = req.query;
  const { title, description } = req.body;
  const userId = req.user.userId;

  try {
    const { error, value } = createPostSchema.validate({ title, description, userId });
    if (error) {
      return res.status(401).json({ success: false, message: error.details[0].message });
    }
    const post = await Post.findOne({ _id });
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    if (post.userId.toString() !== userId) {
      return res.status(403).json({ success: false, message: "You are not authorized to update this post" });
    }

    post.title = title;
    post.description = description;
    await post.save();

    res.status(200).json({ success: true, message: "Post updated successfully", data: post });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

exports.deletePost = async (req, res) => {
    const { _id } = req.query;
  const userId = req.user.userId;

  try {
   
    const post = await Post.findOne({_id});
    if(!post){
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    if(post.userId.toString() !== userId){
      return res.status(403).json({ success: false, message: "You are not authorized to delete this post" });
    }

    await Post.deleteOne({_id});

    res.status(200).json({ success: true, message: "Post deleted successfully",});
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
}