const Puskesmas = require("../models/puskesmasModel");
const { kirim } = require("../utils/response");

exports.getAllPuskesmas = async (req, res, next) => {
  try {
    kirim(res, 200, "success", "Daftar puskesmas", await Puskesmas.find());
  } catch (err) {
    next(err);
  }
};

exports.getPuskesmasById = async (req, res, next) => {
  try {
    const puskesmas = await Puskesmas.findById(req.params.id);
    if (!puskesmas) return kirim(res, 404, "error", "Puskesmas tidak ditemukan", null);
    res.status(200).json(puskesmas);
  } catch (error) {
    next(error);
  }
};

exports.createPuskesmas = async (req, res, next) => {
  try {
    const { nama, alamat, kecamatan } = req.body || {};
    if (typeof nama !== "string" || nama.trim() === "") {
      return kirim(res, 400, "error", "Field nama wajib diisi", null);
    }
    const baru = await Puskesmas.create({ nama, alamat, kecamatan });
    kirim(res, 201, "success", "Puskesmas berhasil ditambahkan", baru);
  } catch (err) {
    next(err);
  }
};

exports.updatePuskesmas = async (req, res, next) => {
  try {
    const { nama, alamat, kecamatan } = req.body || {};
    if (typeof nama !== "string" || !nama.trim()) {
      return kirim(res, 400, "error", "Field nama wajib diisi", null);
    }
    const updated = await Puskesmas.findByIdAndUpdate(
      req.params.id,
      { nama: nama.trim(), alamat, kecamatan },
      { new: true, runValidators: true }
    );
    if (!updated) return kirim(res, 404, "error", "Puskesmas tidak ditemukan", null);
    kirim(res, 200, "success", "Puskesmas berhasil diubah", updated);
  } catch (error) {
    next(error);
  }
};

exports.deletePuskesmas = async (req, res, next) => {
  try {
    const deleted = await Puskesmas.findByIdAndDelete(req.params.id);
    if (!deleted) return kirim(res, 404, "error", "Puskesmas tidak ditemukan", null);
    kirim(res, 200, "success", "Puskesmas berhasil dihapus", null);
  } catch (error) {
    next(error);
  }
};

