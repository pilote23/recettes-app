export default function MyButton({
    color,
    content,
    handleClick,
    component: ButtonComponent = "button",
    ...otherProps
}) {
    return <ButtonComponent
        onClick={handleClick}
        {...otherProps}
        className={color === "red" ? "button button-danger" : "button"}
    >
        {content}
    </ButtonComponent>
}
