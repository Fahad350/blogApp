const { validateToken } = require("../services/auth");
const User = require("../Models/user");

function checkForAuthenticationCookie(cookieName) {
  return async (req, res, next) => {
    const tokenCookieValue = req.cookies[cookieName];
    if (!tokenCookieValue) {
      return next(); // <<<< important!
    }

    try {
      const userPayload = validateToken(tokenCookieValue);
      //   req.user = userPayload;
      // } catch (error) {
      //   // optionally log or handle token validation errors
      // }
      const user = await User.findById(userPayload._id).lean(); // or .select("fullName email")
      req.user = user;
      res.locals.user = user; // So you can use it in EJS
    } catch (error) {
      req.user = null;
      res.locals.user = null;
    }
    next();
  };
}

module.exports = {
  checkForAuthenticationCookie,
};
