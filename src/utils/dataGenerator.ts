import { randomInt } from "node:crypto";

const FIRST_NAMES = ["Aarav", "Priya", "Rohan", "Ananya", "Kabir", "Meera", "Vihaan", "Isha"];
const LAST_NAMES = ["Sharma", "Verma", "Patel", "Iyer", "Khan", "Nair", "Singh", "Gupta"];

const letters = (length: number): string =>
  Array.from({ length }, () => String.fromCharCode(97 + randomInt(26))).join("");

const digits = (length: number): string => Array.from({ length }, () => String(randomInt(10))).join("");

export interface EmployeeData {
  firstName: string;
  middleName: string;
  lastName: string;
  employeeId: string;
}

/** Unique, readable test data so parallel runs never collide on the shared demo instance. */
export const generateEmployee = (): EmployeeData => ({
  firstName: `${FIRST_NAMES[randomInt(FIRST_NAMES.length)]}${letters(3)}`,
  middleName: "",
  lastName: `${LAST_NAMES[randomInt(LAST_NAMES.length)]}${letters(3)}`,
  // OrangeHRM limits employee ids to 10 characters
  employeeId: `PW${digits(7)}`,
});

export const fullName = (e: Pick<EmployeeData, "firstName" | "lastName">): string =>
  `${e.firstName} ${e.lastName}`.trim();
