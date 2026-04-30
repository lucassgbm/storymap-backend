const router = require('express').Router();
const c = require('../controllers/projects');
router.get('/',              c.list);
router.get('/:id',           c.getOne);
router.get('/:id/stats',     c.stats);
router.post('/',             c.create);
router.put('/:id',           c.update);
router.delete('/:id',        c.remove);
module.exports = router;
