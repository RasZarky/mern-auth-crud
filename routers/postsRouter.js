const express = require('express'); 
const { identification } = require('../middlewares/identification');
const postController = require('../controllers/postController');

const router = express.Router();    

router.get('/all-posts', identification, postController.getPosts);
router.get('/single-post', identification, postController.getSinglePost);
router.post('/create-post', identification, postController.createPost);

router.put('/update-post', identification, postController.updatePost);
router.delete('/delete-post', identification, postController.deletePost);

module.exports = router;