/** The AS mark (same drawing as the favicon) with the name beside it. */
export default function Logo() {
  return (
    <span className="brand">
      <img src="/icon.svg" alt="" width={36} height={36} />
      <span>
        <b>Aamir Sohail</b>
        <small>Web Developer</small>
      </span>
    </span>
  );
}
