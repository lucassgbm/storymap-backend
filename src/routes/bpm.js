const router = require('express').Router();
const c = require('../controllers/bpm');
router.get('/story/:storyId',          c.getByStory);
router.post('/story/:storyId/generate', c.generate);
router.put('/:id',                     c.update);
router.delete('/:id',                  c.remove);
module.exports = router;
