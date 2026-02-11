export default function ApplicationLogo(props) {
    return (
        <h1 {...props} className={`text-3xl font-black tracking-tighter text-white ${props.className}`}>
            CINE<span className="text-red-600">RESERVE</span>
        </h1>
    );
}