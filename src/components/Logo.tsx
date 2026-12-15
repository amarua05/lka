// Ported from the prototype's MK: three overlapping letter-blocks (L+ost, K+its,
// A+rchive) that expand into the full wordmark on hover — see .logo-mk/.logo-w in
// globals.css. The parent link supplies the accessible name; this is purely decorative.
export function Logo() {
  return (
    <span className="logo-mk" aria-hidden="true">
      <span className="logo-w">
        <b>L</b>
        <i>ost</i>
      </span>
      <span className="logo-w">
        <b>K</b>
        <i>its</i>
      </span>
      <span className="logo-w">
        <b>A</b>
        <i>rchive</i>
      </span>
    </span>
  );
}
