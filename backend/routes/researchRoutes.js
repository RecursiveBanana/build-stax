const express = require('express');
const router = express.Router();
const {
    createResearch,
    getAllResearch,
    updateResearch,
    deleteResearch,
    updateResearchStage,
    addResearchDocument,
    deleteResearchDocument,
    getResearchByProjectId,
    addResearchStage,
    updateResearchStageDetails,
    deleteResearchStage
} = require('../controllers/researchController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, admin, createResearch)
    .get(protect, admin, getAllResearch);

router.route('/:id')
    .put(protect, admin, updateResearch)
    .delete(protect, admin, deleteResearch);

router.route('/:id/stage').put(protect, admin, updateResearchStage); // Legacy/Status only
router.route('/:id/stages').post(protect, admin, addResearchStage);
router.route('/:id/stages/:stageId')
    .put(protect, admin, updateResearchStageDetails)
    .delete(protect, admin, deleteResearchStage);

router.route('/:id/documents').post(protect, admin, addResearchDocument);
router.route('/:id/documents/:docId').delete(protect, admin, deleteResearchDocument);

router.route('/project/:projectId').get(protect, getResearchByProjectId); // Allow users to see their research project

module.exports = router;
