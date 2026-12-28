export function QuickStat({ label = "", value = "" }) {
    return (
        <div className="column is-6-mobile is-3-desktop">
            <div
             className="box has-background-info-light has-text-centered py-4 px-3"
             style={{height:"100%"}}
            >
                <p className="title is-5 has-text-info-dark mb-2">{label}</p>
                
                <p className="subtitle is-6 is-size-7-mobile has-text-link has-text-weight-semibold mb-0">
                {value}
                </p>
            </div>
        </div>
    );
}
