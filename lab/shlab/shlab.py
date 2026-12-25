"""shlab: a shell (module N3). Run `python3 check_shlab.py 1` (or 2, 3, 4, all).
Everything marked TODO is yours. Standard library only, and not the modules subprocess and shlex.
Parts 3 and 4 start real processes. They need Linux, macOS, WSL or Termux, with bash to compare with.
Parts 1 and 2 also run in the browser, whose Python has no fcntl: import that inside a function, if you use it.

The language, a part of what bash understands:

  line      a comment starts with # where a word could start, and goes to the end of the line
  list      and-or lists separated by ; or &      a & after one runs it in the background
  and-or    pipelines joined by && or ||          from left to right, both equally strong
  pipeline  [!] command | command | ...           ! turns the status round: 0 becomes 1, anything else 0
  command   words and redirections in any order; words NAME=value before the program's name are assignments
  redirect  [digit]> file   [digit]>> file   [digit]< file   [digit]>& digit

Left out: * and ?, ~, $(...), parentheses, if and loops, here-documents. The checks don't use them."""
import os, signal, sys


# ---------------------------------------------------------------- PART 1: words
class Op(str):
    """An operator: | || && & ; > >> < >& and the last four with one digit in front, such as Op("2>")."""


def lex(line):
    """Cut a line into a list of Op and of words. A word may be any object of your own, as long as expand()
    below understands it. It must remember which of its characters were quoted, and how.
    - Blanks (space, tab) separate words. The longest operator wins: && and not & &.
    - A digit belongs to a redirection if it stands alone directly before it:  2>f  but not  2 >f  or  a2>f
    - '...'  everything inside is literal, backslashes too.
    - "..."  is literal except $, and a backslash before one of  " \\ $ `  which makes that character literal.
      Before any other character the backslash stays.
    - A backslash outside quotes makes the next character literal and disappears.
    - Pieces that touch are one word:  a'b c'"d"  is the word  ab cd
    Raise ValueError if a quote isn't closed."""
    return []  # TODO


# ---------------------------------------------------------------- PART 2: variables
def expand(word, get):
    """The list of texts that one word turns into: usually one, but there may be none or several.
    get(name) returns the value of a variable, or None if there is none.
    - $NAME and ${NAME} are replaced by the value, or by nothing. A name is a letter or _, then letters, digits
      and _. $? asks for get("?"). A $ before anything else stays.
    - Inside '...' or after a backslash nothing is replaced.
    - Inside "..." the value stays in one piece. Outside quotes it is split at blanks (space, tab, newline).
    - A word that is empty in the end disappears, unless a part of it was quoted: "" is an empty argument.
      A quoted part counts as text even if it is empty: with x="a " the word  $x""  gives a and an empty text.
    - What comes out of a variable isn't looked at again: quotes and operators in a value are ordinary text."""
    return []  # TODO


# ---------------------------------------------------------------- PARTS 3 AND 4: running
class Shell:
    def __init__(self):
        self.status = 0  # of the last command, which $? shows

    def run(self, line):
        """Run one line, and set self.status.

        Part 3: one command, or several with ; between them.
        - Look for the program in the directories of $PATH, in order, unless its name contains a /.
        - Status 127 and a message on standard error if there is no such program, 126 if it can't be executed.
          A program killed by signal n gives 128 + n.
        - Redirections work from left to right, before the program starts, and only for that command. If a file
          can't be opened, the command doesn't run and its status is 1. A redirection without a command is allowed.
        - Assignments without a program set variables of the shell. Before a program they are in that program's
          environment only. Each can use the ones before it:  A=1 B=$A prog. A value isn't split. All variables that
          came from the environment are passed on.
        - Built in:  cd [dir]    export NAME  or  NAME=value ...    exit [status]    Their redirections work too.
          exit without a number uses the last status.
        - If the line can't be understood, print a message, run nothing of it, and set the status to 2.

        Part 4: pipelines, && || ! and &.
        - All commands of a pipeline run at the same time. The status is that of the last one.
        - A built-in command in a pipeline of two or more changes nothing in the shell itself. The same is
          true of everything in a background job.
        - After & the status is 0, and the shell doesn't wait.
        - Built in:  wait   waits for all jobs, with status 0
                     jobs   prints a line for each job, and forgets those that have ended:
          [1]-  Running                 sleep 5 &
          [2]+  Done                    true
          The state is 24 wide. + marks the job with the highest number and - the next one; others have a space.
          The text is what was typed. A new job's number is the highest one in use plus 1, or 1. If a job ended
          with a status other than 0, the state is  Exit 3  with its status."""
        # TODO


# ---------------------------------------------------------------- given
def main(argv):
    """python3 shlab.py            talk to your shell
    python3 shlab.py -c TEXT    run each line of TEXT"""
    sh = Shell()
    if argv[:1] == ["-c"]:
        for line in argv[1].split("\n"): sh.run(line)
    else:
        while True:
            try: line = input("$ ")
            except EOFError: break
            sh.run(line)
    sys.stdout.flush()
    sys.exit(sh.status)


if __name__ == "__main__": main(sys.argv[1:])
