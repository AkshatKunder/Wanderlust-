const passport = require("passport");
const User = require("../../models/user");
const ExpressError = require("../../utils/ExpressError");
const { currentUser } = require("../../utils/serialize");
const { sendData, sendError } = require("../../utils/sendJson");

module.exports.me = (req, res) => {
  sendData(res, { user: currentUser(req.user) });
};

module.exports.signup = async (req, res, next) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    throw new ExpressError(400, "Username, email, and password are required.");
  }

  try {
    const user = new User({ email, username });
    const registered = await User.register(user, password);
    req.login(registered, (err) => {
      if (err) {
        return next(err);
      }
      sendData(res, { user: currentUser(registered) }, 201);
    });
  } catch (error) {
    throw new ExpressError(400, error.message);
  }
};

module.exports.login = (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      return sendError(res, 401, info?.message || "Invalid username or password.");
    }
    req.logIn(user, (loginErr) => {
      if (loginErr) {
        return next(loginErr);
      }
      sendData(res, { user: currentUser(user) });
    });
  })(req, res, next);
};

module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.session.destroy((destroyErr) => {
      if (destroyErr) {
        return next(destroyErr);
      }
      res.clearCookie("connect.sid");
      sendData(res, { user: null });
    });
  });
};
