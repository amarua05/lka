/** Cloudinary resizes on the fly when the width is part of the URL; any other URL passes through unchanged. */
export const photoUrl = (url: string, width: number) => url.replace("/image/upload/", `/image/upload/f_auto,q_auto,c_limit,w_${width}/`);
