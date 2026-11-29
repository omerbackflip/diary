module.exports = mongoose => {
  var schema = mongoose.Schema(
    {
      mainFlatId: { type: Number, default: null, min: 1, validate: value => value == null || Number.isInteger(value) },
      name: String,
      phone: String,
      description: String,
      status: String,
      arrivedFrom: String,
      interested: String,
      last_update: Date,
      email: String,
      trackDate: Date,
      trackRemark: String,
      adName: String,
      meeting: Boolean,
    },
    { timestamps: true }
  );

  const Lead = mongoose.model("lead", schema);
  return Lead;
};
