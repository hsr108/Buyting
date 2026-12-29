// Tells the admin when some pictures did not reach Cloudinary.
export const savedMessage = (text, sent, saved) =>
    sent === saved ? text : `${text}, but ${sent - saved} of ${sent} pictures could not be uploaded`;
