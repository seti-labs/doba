"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isAddress } from "ethers";
import { useState } from "react";

interface AddressInputProps {
	label?: string;
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	disabled?: boolean;
	error?: string;
}

export function AddressInput({
	label = "Ethereum Address",
	value,
	onChange,
	placeholder = "0x...",
	disabled = false,
	error,
}: AddressInputProps) {
	const [touched, setTouched] = useState(false);

	const isValid = value ? isAddress(value) : true;
	const showError = touched && !isValid && value.length > 0;

	return (
		<div className="space-y-2">
			<Label htmlFor="address-input">{label}</Label>
			<Input
				id="address-input"
				type="text"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				onBlur={() => setTouched(true)}
				placeholder={placeholder}
				disabled={disabled}
				className={showError ? "border-destructive" : ""}
			/>
			{showError && (
				<p className="text-sm text-destructive">
					Invalid Ethereum address format
				</p>
			)}
			{error && (
				<p className="text-sm text-destructive">{error}</p>
			)}
			{isValid && value && (
				<p className="text-sm text-muted-foreground">
					✓ Valid Ethereum address
				</p>
			)}
		</div>
	);
}
