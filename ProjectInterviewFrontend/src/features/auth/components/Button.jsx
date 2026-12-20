const Button = ({ name, type = "submit", disabled = false }) => {
  return (
    <div className="mt-4">
      <button
        className="w-full cursor-pointer rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
        type={type}
        disabled={disabled}
      >
        {name}
      </button>
    </div>
  );
};

export default Button;
