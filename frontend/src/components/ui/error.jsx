export function ErrorMessage({text='Error'}) {
    return (
        <div className="notification is-danger is-light mb-4">{text}</div>
    );
}
