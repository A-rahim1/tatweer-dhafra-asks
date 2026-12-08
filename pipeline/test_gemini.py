from gemini_client import ask_gemini

text, used = ask_gemini("In one sentence, what is the Liwa Oasis?")
print("Model used:", used)
print(text)