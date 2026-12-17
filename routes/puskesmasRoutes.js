const router = require("express").Router();
const ctrl = require("../controllers/puskesmasController");
const { authenticate, requireAdmin } = require("../middlewares/auth");
const validateId = require("../middlewares/validateId");

router.get("/", authenticate, ctrl.getAllPuskesmas);
router.get("/:id", authenticate, validateId, ctrl.getPuskesmasById);
router.post("/", authenticate, ctrl.createPuskesmas);
router.put("/:id", authenticate, validateId, ctrl.updatePuskesmas);
router.delete("/:id", authenticate, requireAdmin, validateId, ctrl.deletePuskesmas);

module.exports = router;

