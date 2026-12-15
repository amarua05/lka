import { buttonClasses, type ButtonVariant } from "@/lib/button-styles";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  active?: boolean;
};

export function Button({ variant = "secondary", active, className, ...props }: Props) {
  return <button className={buttonClasses(variant, { active, className })} {...props} />;
}
