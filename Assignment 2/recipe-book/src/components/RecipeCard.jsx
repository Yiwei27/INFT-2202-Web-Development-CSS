// Reusable bootsrap card
function BootstrapCard({ title, children, colClass = "col-12 col-md-6 col-lg-4 mb-4" }) {
    return (
        <div className={colClass}>
            <div className="card w-100 h-100 shadow-sm">
                <div className="card-body">
                    {title && (
                        <h5 className="card-title mb-3">{title}</h5>
                    )}
                    {children}
                </div>
            </div>
        </div>
    );
}

export default BootstrapCard;