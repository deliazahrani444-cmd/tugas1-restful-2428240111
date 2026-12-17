const router = require("express").Router();
const ctrl = require("../controllers/vaccinationController");
const validateId = require("../middlewares/validateId");
const { authenticate, requireAdmin } = require("../middlewares/auth");

router.get("/", authenticate, ctrl.getAllVaccinations);
router.get("/:id", authenticate, validateId, ctrl.getVaccinationById);
router.post("/", authenticate, ctrl.createVaccination);
router.post("/:id/efek-samping", authenticate, validateId, ctrl.addEfekSamping);
router.put("/:id", authenticate, validateId, ctrl.updateVaccination);
router.delete("/:id", authenticate, requireAdmin, validateId, ctrl.deleteVaccination);

module.exports = router;

