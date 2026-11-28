import { countryCodes } from '../utils/validators';

const base =
  'border border-orange-200 rounded-xl px-3 py-3 text-sm bg-white focus:outline-none focus:border-brand';

function PhoneInput({ countryCode, phone, onChange }) {
  const country = countryCodes.find((c) => c.code === countryCode);

  return (
    <div className="flex gap-2">
      <select
        name="countryCode"
        value={countryCode}
        onChange={onChange}
        aria-label="Country code"
        className={base}
      >
        {countryCodes.map((c) => (
          <option key={c.code} value={c.code}>
            {c.label}
          </option>
        ))}
      </select>
      <input
        id="phone"
        name="phone"
        type="tel"
        inputMode="numeric"
        required
        value={phone}
        onChange={onChange}
        maxLength={country.digits}
        placeholder={`${country.digits} digit number`}
        className={`${base} flex-1 min-w-0`}
      />
    </div>
  );
}

export default PhoneInput;